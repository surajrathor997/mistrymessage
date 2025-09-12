import {Text,Html,Font,Preview,Heading,Row,Section,Button,Head} from '@react-email/components';


interface VerificationEmailProps {
    username:string;
    otp:string;
}

export default function VerificationEmail({username,otp}:VerificationEmailProps) {
    return (
        <Html lang="en" dir='ltr' >
            <Head>
                <title>Verification Code</title>
                <Font fontFamily="Helvetica" fallbackFontFamily="Arial" fontWeight="400" 
                 />
                    
            </Head>
            <Preview>  Here&apos;s Your verification code: {otp} </Preview>
            <Section>
                <Row>
                <Heading style={{textAlign:"center"}}>{username}  MistryMessage</Heading>
                </Row>
                <Row>
                    <Text>
                        Thank for registering please use the follwing verigication code to verify your account.
                    </Text>
                </Row>
                <Row>
                    <Text style={{fontSize:"20px",fontWeight:"bold"}}>Your verification code is:{otp} </Text>
                </Row>


            </Section>


             </Html>

    )
}